import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import CircuitBackground from "@/components/CircuitBackground";
import CommandPalette from "@/components/CommandPalette";
import { site } from "@/content/site";
import { getPublishedPosts } from "@/lib/posts";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], weight: ["400", "600"], display: "block", variable: "--font-display" });
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], display: "block", variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "block", variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, type: "website", url: site.url },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6EFE4" },
    { media: "(prefers-color-scheme: dark)", color: "#1C1512" },
  ],
};

// Runs before first paint:
// - theme: the saved choice, else the OS preference
// - data-kbd: which shortcut hint the command palette button shows
//   ("touch" for phones/tablets, "mac" for Apple keyboards, "other" otherwise)
const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.dataset.theme=t}catch(e){d.dataset.theme="light"}try{var touch=window.matchMedia("(hover: none) and (pointer: coarse)").matches;var ua=navigator.userAgentData;var p=(ua&&ua.platform)||navigator.userAgent||"";d.dataset.kbd=touch?"touch":(/mac|iphone|ipad/i.test(p)?"mac":"other")}catch(e){d.dataset.kbd="other"}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const posts = getPublishedPosts().map(({ slug, title }) => ({ slug, title }));

  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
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
