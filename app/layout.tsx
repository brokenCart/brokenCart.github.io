import type { Metadata, Viewport } from "next";
import { Courier_Prime, Tinos } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const display = Courier_Prime({ subsets: ["latin"], weight: ["700"], display: "swap", variable: "--font-display" });
const body = Tinos({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  display: "swap",
  fallback: ["Times New Roman", "Times", "serif"],
  variable: "--font-body",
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
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <footer className="site-footer">
          <p>© {new Date().getFullYear()} {site.name}</p>
        </footer>
      </body>
    </html>
  );
}
