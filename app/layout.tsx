import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import CircuitBackground from "@/components/CircuitBackground";
import CommandPalette from "@/components/CommandPalette";
import { site } from "@/content/site";
import { getPublishedPosts } from "@/lib/posts";
import { themeBootScript } from "@/lib/theme";
import "./globals.css";

// display "swap": text shows straight away in a fallback font and switches
// when the web font arrives. next/font sizes the fallback to match, so the
// switch barely moves anything.
const display = Fraunces({ subsets: ["latin"], weight: ["400", "600"], display: "swap", variable: "--font-display" });
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-body" });
// Mono is only for small labels, so it isn't preloaded: preloading it slowed
// the other fonts by sharing the connection with them. No sized fallback:
// globals.css falls back to the system monospace font instead.
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, type: "website", url: site.url },
};

// Runs before first paint:
// - theme: the saved choice, else the default for the OS light/dark preference
//   (also sets the browser's theme-color to the theme's background)
// - data-kbd: which shortcut hint the command palette button shows
//   ("touch" for phones/tablets, "mac" for Apple keyboards, "other" otherwise)
const themeScript = `(function(){var d=document.documentElement;try{${themeBootScript()}}catch(e){d.dataset.theme="parchment";d.dataset.mode="light"}try{var touch=window.matchMedia("(hover: none) and (pointer: coarse)").matches;var ua=navigator.userAgentData;var p=(ua&&ua.platform)||navigator.userAgent||"";d.dataset.kbd=touch?"touch":(/mac|iphone|ipad/i.test(p)?"mac":"other")}catch(e){d.dataset.kbd="other"}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const posts = getPublishedPosts().map(({ slug, title }) => ({ slug, title }));

  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#F6EFE4" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <CircuitBackground />
        <div className="page">{children}</div>
        <CommandPalette
          posts={posts}
          email={site.email}
          links={{ github: site.links.github, linkedin: site.links.linkedin, dotfiles: site.links.dotfiles }}
        />
      </body>
    </html>
  );
}
