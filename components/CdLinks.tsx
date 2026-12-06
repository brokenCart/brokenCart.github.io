import Link from "next/link";

type Props = {
  /** Where each link goes, shown as `cd <path>`, e.g. { path: "~/projects", href: "/projects/" }. */
  to: { path: string; href: string }[];
};

/** Terminal-style navigation links at the top of inner pages: `cd ~`, `cd ~/projects`, … */
export default function CdLinks({ to }: Props) {
  return (
    <nav className="cd-links" aria-label="Go up">
      {to.map((t) => (
        <Link key={t.href} className="mono-link" href={t.href}>
          cd {t.path}
        </Link>
      ))}
    </nav>
  );
}
