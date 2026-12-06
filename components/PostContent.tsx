"use client";

import { useEffect, useRef } from "react";

/**
 * Rendered Markdown for posts and project pages. After it mounts, every code
 * block gets a "copy" button in its top-right corner.
 */
export default function PostContent({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const timers: number[] = [];

    for (const pre of root.querySelectorAll<HTMLPreElement>("pre")) {
      if (pre.parentElement?.classList.contains("code-block")) continue;

      // Wrap the <pre> so the button stays put when the code scrolls sideways.
      const wrap = document.createElement("div");
      wrap.className = "code-block";
      pre.replaceWith(wrap);
      wrap.appendChild(pre);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy";
      btn.textContent = "copy";
      btn.setAttribute("aria-label", "Copy code");
      btn.addEventListener("click", async () => {
        const text = (pre.querySelector("code") ?? pre).textContent ?? "";
        btn.textContent = (await copyText(text.replace(/\n$/, ""))) ? "copied" : "failed";
        btn.focus(); // the fallback copy moves focus to a temporary textarea
        btn.classList.add("is-done");
        timers.push(
          window.setTimeout(() => {
            btn.textContent = "copy";
            btn.classList.remove("is-done");
          }, 1500),
        );
      });
      wrap.appendChild(btn);
    }

    return () => timers.forEach(clearTimeout);
  }, [html]);

  return <div ref={ref} className="post-content" dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Clipboard API first; the old execCommand route covers browsers or pages where it's blocked. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      ta.remove();
    }
  }
}
