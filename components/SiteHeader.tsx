import Link from "next/link";
import MobileMenu from "@/components/MobileMenu";
import PaletteButton from "@/components/PaletteButton";
import ThemePickerButton from "@/components/ThemePickerButton";
import ThemeToggle from "@/components/ThemeToggle";
import { site } from "@/content/site";

const nav = [
  { href: "/#experience", label: "Experience" },
  { href: "/#projects", label: "Projects" },
  { href: "/#writing", label: "Writing" },
  { href: "/#volunteering", label: "Volunteering" },
  { href: "/#contact", label: "Contact" },
];

export default function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="site-name" href="/">
        {site.name}
      </Link>
      <nav className="site-nav" aria-label="Main">
        {nav.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="header-tools">
        <PaletteButton />
        <ThemePickerButton />
        <ThemeToggle />
        <MobileMenu items={nav} />
      </div>
    </header>
  );
}
