import Link from "next/link";
import { site } from "@/content/site";

/** The line above an inner page's title: the site name, then the section the page belongs to. */
export default function Breadcrumb({ section }: { section?: { href: string; label: string } }) {
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <Link href="/">{site.name}</Link>
      {section && (
        <>
          <span aria-hidden="true"> / </span>
          <Link href={section.href}>{section.label}</Link>
        </>
      )}
    </nav>
  );
}
