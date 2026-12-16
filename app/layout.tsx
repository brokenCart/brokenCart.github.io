import type { Metadata, Viewport } from "next";
import { Source_Serif_4 } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const body = Source_Serif_4({
  subsets: ["latin"],
  axes: ["opsz"], // finer letterforms at heading sizes, sturdier ones in text
  display: "swap",
  variable: "--font-body",
});

// Separate so it downloads only on pages that use italics.
const italic = Source_Serif_4({
  subsets: ["latin"],
  axes: ["opsz"],
  style: "italic",
  display: "swap",
  preload: false,
  variable: "--font-italic",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, type: "website", url: site.url },
};

// Keep these in step with --ground in globals.css.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#c6c6c6" },
    { media: "(prefers-color-scheme: dark)", color: "#252323" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${italic.variable}`}>
      <body>
        {children}
        <footer className="site-footer">
          <p>© {new Date().getFullYear()} {site.name}</p>
        </footer>
      </body>
    </html>
  );
}
